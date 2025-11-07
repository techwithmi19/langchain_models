from langchain_community.tools import DuckDuckGoSearchRun, ShellTool
from langchain_core.tools import tool
from langchain.tools import StructuredTool
from pydantic import BaseModel, Field
from langchain.tools import BaseTool
from typing import Type

# web search tool
search_tool = DuckDuckGoSearchRun()
results = search_tool.invoke('IPL News')

# shell tool
shell_tool = ShellTool()
results = shell_tool.invoke('whoami')

# custom tool Using @tool decorator
@tool
def multiply(a: int, b: int) -> int:
  """Multiple two numbers"""
  return a*b

result = multiply.invoke({'a':3, 'b':5})
print(multiply.name)
print(multiply.description)
print(multiply.args)
print(multiply.args_schema.model_json_schema())

# custom tool Using Structured Tool
class MultiplyInput(BaseModel):
  a: int = Field(required=True, description="The first number to add")
  b: int = Field(required=True, description="The second number to add")

def multiply_func(a: int, b: int) -> int:
  return a*b

multiply_tool = StructuredTool.from_function(
    func = multiply_func,
    name="multiply",
    description="Multiply two numbers",
    args_schema=MultiplyInput
)
result = multiply_tool.invoke({'a': 3, 'b': 5})
print(result)
print(multiply_tool.name)
print(multiply_tool.description)
print(multiply_tool.args)

# custom tool Using BaseTool Class
class MultiplyTool(BaseTool):
  name: str = "multiply"
  description: str = "Multiply two numbers"

  args_schema: Type[BaseModel] = MultiplyInput

  def _run(self, a: int, b: int) -> int:
    return a * b
  
multiply_tool = MultiplyTool()
result = multiply_tool.invoke({'a': 3, 'b': 5})
print(result)
print(multiply_tool.name)
print(multiply_tool.description)
print(multiply_tool.args)

# toolkit
# custom tools
@tool
def add(a: int, b: int) -> int:
  """Add two numbers"""
  return a + b

@tool
def multiply(a: int, b: int) -> int:
  """Multiply two numbers"""
  return a * b

class MathToolkit:
  def get_tools(self):
    return [add, multiply]
  
toolkit = MathToolkit()
tools = toolkit.get_tools()

for tool in tools:
  print(tool.name, "=>", tool.description)

print(results)
