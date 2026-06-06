import unittest
from analyzer import execute_code_for_testcase

class TestIO(unittest.TestCase):
    def test_execute_code_with_input(self):
        code = "import sys\nprint(sys.stdin.read().strip())"
        result = execute_code_for_testcase(code, "Hello World Input")
        self.assertEqual(result["stdout"].strip(), "Hello World Input")

    def test_execute_code_name_error(self):
        result = execute_code_for_testcase("return undefined_var", "")
        self.assertFalse(result["success"])

    def test_execute_code_multiple_inputs(self):
        code = "a = input()\nb = input()\nprint(a+b)"
        result = execute_code_for_testcase(code, "1\n2\n")
        self.assertEqual(result["stdout"].strip(), "12")

    def test_execute_code_int_inputs(self):
        code = "a = int(input())\nb = int(input())\nprint(a+b)"
        result = execute_code_for_testcase(code, "5\n10\n")
        self.assertEqual(result["stdout"].strip(), "15")

    def test_execute_code_split_input(self):
        code = "a, b = map(int, input().split())\nprint(a*b)"
        result = execute_code_for_testcase(code, "4 5")
        self.assertEqual(result["stdout"].strip(), "20")

    def test_execute_code_array_input(self):
        code = "arr = list(map(int, input().split()))\nprint(sum(arr))"
        result = execute_code_for_testcase(code, "1 2 3 4 5")
        self.assertEqual(result["stdout"].strip(), "15")

    def test_execute_code_empty_input(self):
        code = "try:\n    input()\nexcept EOFError:\n    print('EOF')"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stdout"].strip(), "EOF")

    def test_execute_code_stdout_formatting(self):
        code = "print('A', end='')\nprint('B', end='')"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stdout"].strip(), "AB")

    def test_execute_code_stderr_writing(self):
        code = "import sys\nsys.stderr.write('Error Log')"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stderr"].strip(), "Error Log")

    def test_execute_code_large_output(self):
        code = "print('X' * 1000)"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(len(result["stdout"].strip()), 1000)

    def test_execute_code_multiline_output(self):
        code = "for i in range(3): print(i)"
        result = execute_code_for_testcase(code, "")
        self.assertEqual(result["stdout"].strip(), "0\n1\n2")

    def test_execute_code_special_characters(self):
        code = "print('Line1\\nLine2\\tTab')"
        result = execute_code_for_testcase(code, "")
        self.assertIn("Line1\nLine2\tTab", result["stdout"])

if __name__ == '__main__':
    unittest.main()
