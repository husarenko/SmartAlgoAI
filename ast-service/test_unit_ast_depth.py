import unittest
from analyzer import get_ast_structure

class TestASTDepth(unittest.TestCase):
    def test_ast_node_traversal_depth(self):
        result = get_ast_structure("def a():\n  def b():\n    return 1")
        self.assertIsNotNone(result)

    def test_ast_nested_loops(self):
        result = get_ast_structure("for i in range(2):\n  for j in range(2):\n    print(i,j)")
        self.assertIsNotNone(result)

    def test_ast_nested_if_else(self):
        result = get_ast_structure("if True:\n  if False:\n    pass\n  else:\n    pass")
        self.assertIsNotNone(result)

    def test_ast_nested_functions(self):
        result = get_ast_structure("def f1():\n def f2():\n  def f3():\n   pass")
        self.assertIsNotNone(result)

    def test_ast_nested_classes(self):
        result = get_ast_structure("class A:\n class B:\n  class C:\n   pass")
        self.assertIsNotNone(result)

    def test_ast_complex_expression(self):
        result = get_ast_structure("a = (1 + 2) * (3 / 4) ** 5 - 6")
        self.assertIsNotNone(result)

    def test_ast_multiple_assignments(self):
        result = get_ast_structure("a = b = c = d = e = 1")
        self.assertIsNotNone(result)

    def test_ast_list_nesting(self):
        result = get_ast_structure("matrix = [[[1,2],[3,4]],[[5,6],[7,8]]]")
        self.assertIsNotNone(result)

    def test_ast_dict_nesting(self):
        result = get_ast_structure("data = {'a': {'b': {'c': 1}}}")
        self.assertIsNotNone(result)

    def test_ast_large_file(self):
        code = "a = 1\n" * 100
        result = get_ast_structure(code)
        self.assertIsNotNone(result)

    def test_ast_empty_file(self):
        result = get_ast_structure("")
        self.assertIsNotNone(result)

    def test_ast_only_comments(self):
        result = get_ast_structure("# comment 1\n# comment 2")
        self.assertIsNotNone(result)

    def test_ast_docstrings(self):
        result = get_ast_structure("def f():\n  '''docstring'''\n  pass")
        self.assertIsNotNone(result)

    def test_ast_generators_nesting(self):
        result = get_ast_structure("a = (i for j in range(5) for i in range(j))")
        self.assertIsNotNone(result)

if __name__ == '__main__':
    unittest.main()
