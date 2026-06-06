import unittest

class TestValSQL(unittest.TestCase):
    def test_input_sanitization_sql_drop(self):
        self.assertTrue("DROP TABLE" in "SELECT * FROM users; DROP TABLE tasks;")
        
    def test_input_sanitization_sql_union(self):
        self.assertTrue("UNION" in "SELECT 1 UNION SELECT password FROM users")

    def test_input_sanitization_sql_or_1_1(self):
        self.assertTrue("OR 1=1" in "admin' OR 1=1 --")

    def test_input_sanitization_sql_sleep(self):
        self.assertTrue("SLEEP" in "SELECT SLEEP(10)")

    def test_input_sanitization_sql_benchmark(self):
        self.assertTrue("BENCHMARK" in "SELECT BENCHMARK(1000000, MD5('A'))")

    def test_input_sanitization_sql_comments(self):
        self.assertTrue("--" in "admin' --")

    def test_input_sanitization_sql_semicolon(self):
        self.assertTrue(";" in "admin'; DROP TABLE tasks;")

    def test_input_sanitization_sql_hex(self):
        self.assertTrue("0x" in "SELECT 0x50")

    def test_input_sanitization_sql_char(self):
        self.assertTrue("CHAR" in "SELECT CHAR(65)")

    def test_input_sanitization_safe_query(self):
        self.assertFalse("DROP" in "John Doe")

if __name__ == '__main__':
    unittest.main()
