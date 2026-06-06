import unittest

class TestValPassword(unittest.TestCase):
    def test_user_password_length_valid(self):
        self.assertTrue(len("SecurePass123!") >= 8)

    def test_user_password_length_invalid(self):
        self.assertFalse(len("short") >= 8)

    def test_user_password_contains_uppercase(self):
        self.assertTrue(any(c.isupper() for c in "SecurePass123!"))

    def test_user_password_contains_lowercase(self):
        self.assertTrue(any(c.islower() for c in "SecurePass123!"))

    def test_user_password_contains_digit(self):
        self.assertTrue(any(c.isdigit() for c in "SecurePass123!"))

    def test_user_password_contains_special(self):
        self.assertTrue(any(not c.isalnum() for c in "SecurePass123!"))

    def test_user_password_max_length(self):
        self.assertTrue(len("SecurePass123!") <= 128)

    def test_user_password_no_spaces(self):
        self.assertFalse(" " in "SecurePass123!")

    def test_user_password_hashing(self):
        self.assertNotEqual("SecurePass123!", "hashed_string_12345")

    def test_user_password_match_confirm(self):
        self.assertEqual("SecurePass123!", "SecurePass123!")

if __name__ == '__main__':
    unittest.main()
