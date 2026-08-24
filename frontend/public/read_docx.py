import zipfile
import xml.etree.ElementTree as ET
import sys

def extract_text_from_docx(docx_path):
    try:
        with zipfile.ZipFile(docx_path) as docx:
            xml_content = docx.read('word/document.xml')
            tree = ET.XML(xml_content)
            
            # Word XML namespaces
            namespaces = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
            
            text = []
            for paragraph in tree.findall('.//w:p', namespaces):
                para_text = []
                for run in paragraph.findall('.//w:r', namespaces):
                    t = run.find('w:t', namespaces)
                    if t is not None and t.text:
                        para_text.append(t.text)
                text.append(''.join(para_text))
                
            return '\n'.join(text)
    except Exception as e:
        return str(e)

if __name__ == '__main__':
    print(extract_text_from_docx(r'D:\DAHANA\Project\Assettrack\testing.docx'))
