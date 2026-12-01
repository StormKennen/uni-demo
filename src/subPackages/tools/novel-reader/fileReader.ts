import type { SelectedFile } from '@/platform/file'
// #ifdef H5
import { readH5NovelBytes } from '@/utilsH5/novel-file'
// #endif

type ReadBytesAdapter = (file: SelectedFile) => Promise<Uint8Array>
let readBytesAdapter: ReadBytesAdapter = async () => {
  throw new Error('当前平台不支持本地电子书导入')
}
// #ifdef H5
readBytesAdapter = async (file: SelectedFile) => {
  const raw = file.raw as File | undefined
  if (!raw) throw new Error('所选文件无法访问')
  return readH5NovelBytes(raw)
}
// #endif
// #ifdef MP-WEIXIN
readBytesAdapter = (file: SelectedFile) =>
  new Promise((resolve, reject) => {
    uni.getFileSystemManager().readFile({
      filePath: file.path,
      success: result => {
        if (result.data instanceof ArrayBuffer) resolve(new Uint8Array(result.data))
        else reject(new Error('当前小程序无法可靠读取二进制文件'))
      },
      fail: reject,
    })
  })
// #endif

export const readNovelFileBytes = (file: SelectedFile) => readBytesAdapter(file)
