import client from './client'
import { message } from 'antd'

export const downloadExcel = async (url: string, params: any, defaultFilename: string) => {
  try {
    const response = await client.get(url, {
      params,
      responseType: 'blob', // Important for handling binary file download
    })

    // Create a Blob from the PDF Stream
    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    
    // Create a link element, set its href to the Blob URL, and click it
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    
    // Attempt to extract filename from content-disposition header if available
    let filename = defaultFilename
    const disposition = response.headers['content-disposition']
    if (disposition && disposition.indexOf('attachment') !== -1) {
      const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
      const matches = filenameRegex.exec(disposition)
      if (matches != null && matches[1]) {
        filename = matches[1].replace(/['"]/g, '')
      }
    }
    
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    
    // Cleanup
    link.parentNode?.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
    
    return true
  } catch (error) {
    console.error('Export failed:', error)
    message.error('Gagal mengunduh file Excel.')
    return false
  }
}

export const downloadPdf = async (url: string, defaultFilename: string, postData?: any) => {
  try {
    const response = postData
      ? await client.post(url, postData, { responseType: 'blob' })
      : await client.get(url, { responseType: 'blob' })

    const blob = new Blob([response.data], { type: 'application/pdf' })
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    
    let filename = defaultFilename
    const disposition = response.headers['content-disposition']
    if (disposition && disposition.indexOf('attachment') !== -1) {
      const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
      const matches = filenameRegex.exec(disposition)
      if (matches != null && matches[1]) {
        filename = matches[1].replace(/['"]/g, '')
      }
    }
    
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    
    link.parentNode?.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
    
    return true
  } catch (error) {
    console.error('Download PDF failed:', error)
    message.error('Gagal mengunduh file PDF.')
    return false
  }
}

