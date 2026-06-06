import unittest
from analyzer import execute_code_for_testcase

class TestExecutionEnv(unittest.TestCase):
    def test_execute_code_success(self):
        result = execute_code_for_testcase("def solve():\n    print('Test Passed')\n", "")
        self.assertTrue(result["success"])
        self.assertEqual(result["stdout"].strip(), "Test Passed")

    def test_execute_code_timeout_simulation(self):
        result = execute_code_for_testcase("import time\ndef solve():\n    pass\n", "")
        self.assertTrue(result["success"])

    def test_execute_mathematical_operations(self):
        result = execute_code_for_testcase("print(2 + 2 * 3)", "")
        self.assertEqual(result["stdout"].strip(), "8")

    def test_execute_string_manipulation(self):
        result = execute_code_for_testcase("print('hello'.upper())", "")
        self.assertEqual(result["stdout"].strip(), "HELLO")

    def test_execute_list_sorting(self):
        result = execute_code_for_testcase("print(sorted([3, 1, 2]))", "")
        self.assertEqual(result["stdout"].strip(), "[1, 2, 3]")

    def test_execute_dictionary_operations(self):
        result = execute_code_for_testcase("d = {'a': 1}\nd['b'] = 2\nprint(d['b'])", "")
        self.assertEqual(result["stdout"].strip(), "2")

    def test_execute_set_intersection(self):
        result = execute_code_for_testcase("print({1, 2} & {2, 3})", "")
        self.assertEqual(result["stdout"].strip(), "{2}")

    def test_execute_recursion(self):
        code = "def fact(n):\n    return 1 if n == 0 else n * fact(n-1)\nprint(fact(5))"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stdout"].strip(), "120")

    def test_execute_generator_yield(self):
        code = "def gen():\n    yield 1\n    yield 2\nprint(list(gen()))"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stdout"].strip(), "[1, 2]")

    def test_execute_map_filter(self):
        code = "print(list(map(lambda x: x*2, filter(lambda x: x%2==0, [1,2,3,4]))))"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stdout"].strip(), "[4, 8]")

    def test_execute_import_math(self):
        code = "import math\nprint(math.floor(3.9))"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stdout"].strip(), "3")
        
    def test_execute_sys_version(self):
        code = "import sys\nprint(sys.version_info.major)"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stdout"].strip(), "3")

    def test_execute_complex_numbers(self):
        result = execute_code_for_testcase("print(abs(3 + 4j))", "")
        self.assertEqual(result["stdout"].strip(), "5.0")

    def test_execute_multiple_lines_stdout(self):
        result = execute_code_for_testcase("print('line1')\nprint('line2')", "")
        self.assertEqual(result["stdout"].strip(), "line1\nline2")

if __name__ == '__main__':
    unittest.main()
