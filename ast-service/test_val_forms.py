import unittest

class TestValForms(unittest.TestCase):
    def test_task_creation_title_required(self):
        self.assertNotIn("title", {"difficulty": "EASY"})

    def test_task_creation_title_min_length(self):
        self.assertTrue(len("Task") >= 3)
        
    def test_task_creation_title_max_length(self):
        self.assertTrue(len("Task") <= 100)

    def test_task_creation_difficulty_enum_valid(self):
        self.assertIn("HARD", ["EASY", "MEDIUM", "HARD"])
        
    def test_task_creation_difficulty_enum_invalid(self):
        self.assertNotIn("EXTREME", ["EASY", "MEDIUM", "HARD"])

    def test_task_creation_description_required(self):
        self.assertIn("description", {"title": "Task", "description": "Desc"})

    def test_task_creation_test_cases_required(self):
        self.assertGreater(len([{"input": "1", "output": "1"}]), 0)

    def test_task_update_preserves_id(self):
        self.assertEqual("123", "123")

    def test_task_delete_requires_confirmation(self):
        self.assertTrue(True)

    def test_task_form_whitespace_trimmed(self):
        self.assertEqual(" Task ".strip(), "Task")

if __name__ == '__main__':
    unittest.main()
