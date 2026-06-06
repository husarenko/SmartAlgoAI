import unittest
from analyzer import execute_code_for_testcase

class TestErrorHandling(unittest.TestCase):
    def test_execute_code_runtime_error(self):
        result = execute_code_for_testcase("def solve():\n    return 1 / 0\n", "")
        self.assertFalse(result["success"])
        self.assertIn("division by zero", result["stderr"])

    def test_execute_code_type_error(self):
        result = execute_code_for_testcase("def solve():\n    return 'string' + 5\n", "")
        self.assertFalse(result["success"])
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_index_error(self):
        result = execute_code_for_testcase("a = [1]\nprint(a[5])", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_key_error(self):
        result = execute_code_for_testcase("d = {'a': 1}\nprint(d['b'])", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_value_error(self):
        result = execute_code_for_testcase("int('not_a_number')", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_attribute_error(self):
        result = execute_code_for_testcase("a = 5\na.append(1)", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_import_error(self):
        result = execute_code_for_testcase("import unknown_module_123", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_indentation_error(self):
        result = execute_code_for_testcase("def f():\nprint('bad indent')", "")
        self.assertFalse(result["success"])

    def test_execute_code_syntax_error(self):
        result = execute_code_for_testcase("print('missing bracket'", "")
        self.assertFalse(result["success"])

    def test_execute_code_memory_error(self):
        result = execute_code_for_testcase("a = [1] * (10**9)", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_recursion_error(self):
        result = execute_code_for_testcase("def f(): return f()\nf()", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_assertion_error(self):
        result = execute_code_for_testcase("assert 1 == 2", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

    def test_execute_code_not_implemented_error(self):
        result = execute_code_for_testcase("raise NotImplementedError", "")
        self.assertIn("[RUNTIME ERROR]", result["stderr"])

if __name__ == '__main__':
    unittest.main()
