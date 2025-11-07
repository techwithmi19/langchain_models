from langchain_community.document_loaders import DirectoryLoader, PyPDFLoader

loader = DirectoryLoader(
    path='./files/books',
    glob='*.pdf',
    loader_cls=PyPDFLoader
)

docs = loader.load()
# docs = loader.lazy_load()

for document in docs:
    print(document.metadata)

# print(len(docs))

# print(docs[348].page_content)
# print(docs[348].metadata)