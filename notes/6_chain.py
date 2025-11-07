from langchain.llms import OpenAI
from langchain.chains import LLMChain
from langchain.prompts import PromptTemplate
from langchain.document_loaders import TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.embeddings import OpenAIEmbeddings
from langchain.vectorstores import FAISS
from langchain.chains import RetrievalQA

# Initialize the LLM
llm = OpenAI(model_name="gpt-3.5-turbo", temperature=0.7)
# Create a Prompt Template
prompt = PromptTemplate(
    template="Suggest a catchy blog title about {topic}",
    input_variables=["topic"]
)

# Traditional way
topic = input('Enter a topic')
# Format the prompt manually using PromptTemplate
formatted_prompt = prompt.format(topic=topic)
# Call the LLM directly
blog_title = llm.predict(formatted_prompt)
# Print the output
print("Generated Blog Title:", blog_title)

# LLMChain
chain = LLMChain(llm=llm, prompt=prompt)
# Run the chain with a specific topic
topic = input('Enter a topic')
output = chain.run(topic)
print("Generated Blog Title:", output)

# Load the document
loader = TextLoader("docs.txt")
documents = loader.load()
# Split the text into smaller chunks
text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
docs = text_splitter.split_documents(documents)
# Convert text into embedding & store in FAISS
vectorstore = FAISS.from_documents(docs, OpenAIEmbeddings())
# Create a retriever (fetches relevant documents)
retriever = vectorstore.as_retriever()
# Ask a question
query = "What are the key takeaways from the document?"

# without retrieval chain
# Manually Retriever Relevant Documents
retrieved_docs = retriever.get_relevant_documents(query)
# Combined Retrieved Text into a Single Prompt
retrieved_text = "\n".join([doc.page_content for doc in retrieved_docs])
# Manually Pass Retrieved Text to LLM
prompt = f"Based on the following text, answer the question: {query}\n\n{retrieved_text}"
answer = llm.predict(prompt)

# with retrieval chain
# Create RetrievalQAChain
qa_chain = RetrievalQA.from_chain_type(llm=llm, retriever=retriever)
answer = qa_chain.run(query)

# Print the Answer
print("Answer:", answer)