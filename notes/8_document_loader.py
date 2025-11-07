from langchain_community.document_loaders import TextLoader, CSVLoader, PyPDFLoader, DirectoryLoader, WebBaseLoader
from langchain_openai import ChatOpenAI
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import PromptTemplate
from dotenv import load_dotenv

load_dotenv()
model = ChatOpenAI()
parser = StrOutputParser()

prompt = PromptTemplate(
    template="Write a summary for the followng poem -n {poem}",
    input_variables=['poem']
)

# TextLoader
loader = TextLoader('./files/cricket.txt', encoding='utf-8')

# CSVLoader
loader = CSVLoader(file_path='./files/social_network_ads.csv')

# PyPDFLoader
loader = PyPDFLoader('./files/dl-curriculum.pdf')

# WebBaseLoader
url = 'https://www.flipkart.com/apple-2022-macbook-air-m2-8-gb-256-gb-ssd-mac-os-monterey-mly33hn-a/p/itm0946c05e6335c'
loader = WebBaseLoader(url)

docs = loader.load()

# DirectoryLoader
loader = DirectoryLoader(
    path='./files/books',
    glob='*.pdf',
    loader_cls=PyPDFLoader
)
docs = loader.load()
# docs = loader.lazy_load()
for document in docs:
    print(document.metadata)


chain = prompt | model | parser
result = chain.invoke({'poem': docs[0].page_content})
print(result)
