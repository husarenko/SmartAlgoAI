import unittest
from analyzer import get_ast_structure

class TestASTParser(unittest.TestCase):
    def test_get_ast_structure_valid_code(self):
        result = get_ast_structure("def solve():\n    print('Hello World')\n")
        self.assertEqual(result["type"], "Module")

    def test_get_ast_structure_syntax_error(self):
        result = get_ast_structure("def solve():\n    print('Hello World'")
        self.assertTrue(result["error"].startswith("Syntax error"))

    def test_parse_for_loop(self):
        result = get_ast_structure("for i in range(10):\n    pass")
        self.assertEqual(result["type"], "Module")

    def test_parse_while_loop(self):
        result = get_ast_structure("while True:\n    break")
        self.assertEqual(result["type"], "Module")
        
    def test_parse_class_definition(self):
        result = get_ast_structure("class User:\n    pass")
        self.assertEqual(result["type"], "Module")

    def test_parse_list_comprehension(self):
        result = get_ast_structure("x = [i for i in range(5)]")
        self.assertEqual(result["type"], "Module")

    def test_parse_lambda_function(self):
        result = get_ast_structure("f = lambda x: x + 1")
        self.assertEqual(result["type"], "Module")

    def test_parse_try_except(self):
        result = get_ast_structure("try:\n    pass\nexcept Exception:\n    pass")
        self.assertEqual(result["type"], "Module")

    def test_parse_with_statement(self):
        result = get_ast_structure("with open('file.txt') as f:\n    pass")
        self.assertEqual(result["type"], "Module")

    def test_parse_decorators(self):
        result = get_ast_structure("@staticmethod\ndef func():\n    pass")
        self.assertEqual(result["type"], "Module")

    def test_parse_async_function(self):
        result = get_ast_structure("async def fetch_data():\n    await asyncio.sleep(1)")
        self.assertEqual(result["type"], "Module")

    def test_parse_type_hints(self):
        result = get_ast_structure("def add(x: int, y: int) -> int:\n    return x + y")
        self.assertEqual(result["type"], "Module")

    def test_parse_f_strings(self):
        result = get_ast_structure("name = 'User'\nprint(f'Hello {name}')")
        self.assertEqual(result["type"], "Module")

    def test_parse_match_case(self):
        result = get_ast_structure("match status:\n    case 200:\n        pass")
        self.assertEqual(result["type"], "Module")

    def test_parse_walrus_operator(self):
        result = get_ast_structure("if (n := len('test')) > 2:\n    pass")
        self.assertEqual(result["type"], "Module")

if __name__ == '__main__':
    unittest.main()
