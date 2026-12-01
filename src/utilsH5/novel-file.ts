export const readH5NovelBytes = (file: File): Promise<Uint8Array> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (!(reader.result instanceof ArrayBuffer)) {
        reject(new Error('无法读取本地文件内容'))
        return
      }
      resolve(new Uint8Array(reader.result))
    }
    reader.onerror = () => reject(reader.error || new Error('文件读取失败'))
    reader.onabort = () => reject(new Error('文件读取已取消'))
    reader.readAsArrayBuffer(file)
  })
