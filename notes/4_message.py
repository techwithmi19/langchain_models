from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from langchain_openai import ChatOpenAI
from dotenv import load_dotenv

# load all keys
load_dotenv()

# model creation
model = ChatOpenAI()

# ChatPromptTemplate
chat_template = ChatPromptTemplate([
    ('system', 'You are a helpful {domain} expert'),
    ('human', 'Explain in simple terms, what is {topic}')
])
prompt = chat_template.invoke({'domain':'cricket','topic':'Dusra'})
print(prompt)

# Messages Placeholder with ChatPromptTemplate
chat_template = ChatPromptTemplate([
    ('system', 'You are a helpful customer support agent'),
    MessagesPlaceholder(variable_name='chat_history'),
    ('human', '{query}')
])
# load chat history
chat_history = []
with open('chat_history.txt') as f:
    chat_history.extend(f.readlines())
prompt = chat_template.invoke({'chat_history': chat_history, 'query': 'Where is my refund?'})

# SystemMessage, HumanMessage, AIMessage
messages = [
    SystemMessage(content='You are a helpful assistant'),
    HumanMessage(content='tell me about langchain')
]
result = model.invoke(messages)
messages.append(AIMessage(content=result.content))
print(messages)