from langchain_community.document_loaders import PyPDFLoader, WebBaseLoader, DirectoryLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnableParallel, RunnablePassthrough, RunnableLambda
from langchain_core.output_parsers import StrOutputParser
from dotenv import load_dotenv

load_dotenv()
parser = StrOutputParser()
llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.2)

loader = DirectoryLoader(path='./files/src', glob='*.ts', recursive=True)

# loader = PyPDFLoader('./files/javascript.pdf')
# url = 'https://python.langchain.com/docs/integrations/document_loaders/pypdfloader/'
# loader = WebBaseLoader(url)

docs = loader.lazy_load()

for document in docs:
    print(document.metadata)

# content = docs[0].page_content
# content = " ".join(doc.page_content for doc in docs)

# splitter = RecursiveCharacterTextSplitter(chunk_size=1500, chunk_overlap=250)
# chunks = splitter.create_documents([content])

# embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
# vector_store = FAISS.from_documents(chunks, embeddings)

# retriever = vector_store.as_retriever(search_type="similarity", search_kwargs={"k": 4})

# prompt = PromptTemplate(
#     template="""
#       You are a helpful assistant.
#       Answer ONLY from the provided context.
#       If the context is insufficient, just say you don't know.

#       {context}
#       Question: {question}
#     """,
#     input_variables = ['context', 'question']
# )

# def format_docs(retrieved_docs):
#   context_text = "\n\n".join(doc.page_content for doc in retrieved_docs)
#   return context_text

# parallel_chain = RunnableParallel({
#     'context': retriever | RunnableLambda(format_docs), 
#     'question': RunnablePassthrough() 
# })

# chain = parallel_chain | prompt | llm | parser
# result = chain.invoke('how to use pypdfloader')
# print(result)