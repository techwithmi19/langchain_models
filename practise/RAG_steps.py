from dotenv import load_dotenv

from langchain_openai import OpenAIEmbeddings, ChatOpenAI

from langchain.text_splitter import RecursiveCharacterTextSplitter

from langchain_community.document_loaders import PyPDFLoader, WebBaseLoader
from langchain_community.vectorstores import FAISS

from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnableParallel, RunnablePassthrough, RunnableLambda
from langchain_core.output_parsers import StrOutputParser
import streamlit as st

load_dotenv()
prompt = PromptTemplate(
        template="""
            You are a helpful assistant.
            Answer ONLY from the provided context.
            If the context is insufficient, just say you don't know.

            {context}
            Question: {question}
            """,
            input_variables = ['context', 'question']
        )
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.2)
parser = StrOutputParser()
  

def format_docs(retrieved_docs):
  context_text = "\n\n".join(doc.page_content for doc in retrieved_docs)
  return context_text

def generateText(retriever):
  parallel_chain = RunnableParallel({
        'context': retriever | RunnableLambda(format_docs), 
        'question': RunnablePassthrough() 
    })
  chain = parallel_chain | prompt | llm | parser
  result = chain.invoke('summarize the tutorial')
  st.write(result)

def retrieveContent(vector_store):
  retriever = vector_store.as_retriever(search_type="similarity", search_kwargs={"k": 4})
  generateText(retriever)

def storeContent(chunks):  
  embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
  vector_store = FAISS.from_documents(chunks, embeddings)
  retrieveContent(vector_store)

def splitContent(content):
  splitter = RecursiveCharacterTextSplitter(chunk_size=1500, chunk_overlap=250)
  chunks = splitter.create_documents([content])
  storeContent(chunks)  

def loadContent(url):
  loader = WebBaseLoader(url)
  docs = loader.load()
  content = docs[0].page_content
  splitContent(content)

st.title('Demo App')
url = st.text_input("Enter URL", "Paste here...")
if st.button("Submit"):
  loadContent(url)
