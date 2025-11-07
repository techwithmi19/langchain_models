from langchain_openai import ChatOpenAI
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage
import requests

# tool create
@tool
def multiply(a: int, b: int) -> int:
  """Given 2 numbers a and b this tol returns their product"""
  return a * b

llm = ChatOpenAI()
llm_with_tools = llm.bind_tools([multiply])

query = HumanMessage("can you multiple 3 with 10")
message = [query]

result = llm_with_tools.invoke(message)
message.append(result)

# tool execution
tool_result = multiply.invoke(result.tool_calls[0])
message.append(tool_result)

llm_with_tools.invoke(message)