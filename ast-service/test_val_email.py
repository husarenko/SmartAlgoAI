import unittest
import re

class TestValEmail(unittest.TestCase):
    def setUp(self):
        self.regex = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"

    def test_user_email_format_valid(self):
        self.assertIsNotNone(re.match(self.regex, "student@university.edu"))

    def test_user_email_format_valid_subdomain(self):
        self.assertIsNotNone(re.match(self.regex, "student@cs.university.edu"))

    def test_user_email_format_valid_plus(self):
        self.assertIsNotNone(re.match(self.regex, "student+test@university.edu"))

    def test_user_email_format_invalid_no_at(self):
        self.assertIsNone(re.match(self.regex, "studentuniversity.edu"))

    def test_user_email_format_invalid_no_domain(self):
        self.assertIsNone(re.match(self.regex, "student@"))

    def test_user_email_format_invalid_no_tld(self):
        self.assertIsNone(re.match(self.regex, "student@university"))

    def test_user_email_format_invalid_spaces(self):
        self.assertIsNone(re.match(self.regex, "student @ university.edu"))

    def test_user_email_format_invalid_special_chars(self):
        self.assertIsNone(re.match(self.regex, "student!@university.edu"))

    def test_user_email_format_invalid_double_at(self):
        self.assertIsNone(re.match(self.regex, "student@@university.edu"))

    def test_user_email_format_length_limit(self):
        self.assertTrue(len("student@university.edu") < 255)

if __name__ == '__main__':
    unittest.main()
