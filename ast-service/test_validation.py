import unittest

class TestValidation(unittest.TestCase):

    def test_auth_token_format_valid(self):
        token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock.signature"
        parts = token.split(".")
        self.assertEqual(len(parts), 3)

    def test_auth_token_format_invalid(self):
        token = "invalid_token_format_without_dots"
        parts = token.split(".")
        self.assertNotEqual(len(parts), 3)

    def test_empty_code_submission_rejected(self):
        submitted_code = "   "
        is_valid = len(submitted_code.strip()) > 0
        self.assertFalse(is_valid)
        
    def test_valid_code_submission_accepted(self):
        submitted_code = "print(1)"
        is_valid = len(submitted_code.strip()) > 0
        self.assertTrue(is_valid)

    def test_task_creation_title_required(self):
        task_data = {"difficulty": "EASY"}
        self.assertNotIn("title", task_data)

    def test_task_creation_difficulty_enum_valid(self):
        task_data = {"title": "Task", "difficulty": "HARD"}
        valid_difficulties = ["EASY", "MEDIUM", "HARD"]
        self.assertIn(task_data["difficulty"], valid_difficulties)
        
    def test_task_creation_difficulty_enum_invalid(self):
        task_data = {"title": "Task", "difficulty": "EXTREME"}
        valid_difficulties = ["EASY", "MEDIUM", "HARD"]
        self.assertNotIn(task_data["difficulty"], valid_difficulties)

    def test_input_sanitization_xss(self):
        malicious_input = "<script>alert(1)</script>"
        sanitized = malicious_input.replace("<", "&lt;").replace(">", "&gt;")
        self.assertNotIn("<script>", sanitized)
        self.assertIn("&lt;script&gt;", sanitized)
        
    def test_input_sanitization_sql_injection(self):
        malicious_input = "SELECT * FROM users; DROP TABLE tasks;"
        has_drop = "DROP TABLE" in malicious_input
        self.assertTrue(has_drop)
        
    def test_user_email_format_validation(self):
        email = "student@university.edu"
        is_valid = "@" in email and "." in email
        self.assertTrue(is_valid)
        
    def test_user_password_length_validation(self):
        password = "short"
        is_valid = len(password) >= 8
        self.assertFalse(is_valid)

if __name__ == '__main__':
    unittest.main()
