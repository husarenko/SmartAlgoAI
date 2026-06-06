import unittest
from analyzer import get_ast_structure, execute_code_for_testcase

class TestAnalyzer(unittest.TestCase):

    def test_get_ast_structure_valid_code(self):
        code = "def solve():\n    print('Hello World')\n"
        result = get_ast_structure(code)
        self.assertIn("type", result)
        self.assertEqual(result["type"], "Module")

    def test_get_ast_structure_syntax_error(self):
        code = "def solve():\n    print('Hello World'" # Missing closing paren
        result = get_ast_structure(code)
        self.assertIn("error", result)
        self.assertTrue(result["error"].startswith("Syntax error"))
        
    def test_get_ast_structure_indentation_error(self):
        code = "def solve():\nprint('Hello World')\n" 
        result = get_ast_structure(code)
        self.assertIn("error", result)

    def test_execute_code_success(self):
        code = "def solve():\n    print('Test Passed')\n"
        input_data = ""
        result = execute_code_for_testcase(code, input_data)
        self.assertTrue(result["success"])
        self.assertEqual(result["stdout"].strip(), "Test Passed")

    def test_execute_code_runtime_error(self):
        code = "def solve():\n    return 1 / 0\n"
        input_data = ""
        result = execute_code_for_testcase(code, input_data)
        self.assertFalse(result["success"])
        self.assertIn("division by zero", result["stderr"])
        
    def test_execute_code_type_error(self):
        code = "def solve():\n    return 'string' + 5\n"
        input_data = ""
        result = execute_code_for_testcase(code, input_data)
        self.assertFalse(result["success"])
        self.assertIn("[RUNTIME ERROR]", result["stderr"])
        self.assertIn("concatenate", result["stderr"])

    def test_execute_code_name_error(self):
        code = "def solve():\n    return undefined_var\n"
        input_data = ""
        result = execute_code_for_testcase(code, input_data)
        self.assertFalse(result["success"])
        self.assertIn("[RUNTIME ERROR]", result["stderr"])
        self.assertIn("not defined", result["stderr"])
        
    def test_ast_node_traversal_depth(self):
        code = "def a():\n  def b():\n    return 1"
        result = get_ast_structure(code)
        self.assertIsNotNone(result)
        
    def test_execute_code_with_input(self):
        code = "import sys\ndef solve():\n    print(sys.stdin.read().strip())\n"
        input_data = "Hello"
        result = execute_code_for_testcase(code, input_data)
        self.assertTrue(result["success"])
        self.assertEqual(result["stdout"].strip(), "Hello")

    def test_execute_code_timeout_simulation(self):
        code = "import time\ndef solve():\n    pass\n"
        input_data = ""
        result = execute_code_for_testcase(code, input_data)
        self.assertTrue(result["success"])

if __name__ == '__main__':
    unittest.main()
