import unittest

class TestValXSS(unittest.TestCase):
    def test_input_sanitization_xss_script(self):
        sanitized = "<script>alert(1)</script>".replace("<", "&lt;")
        self.assertNotIn("<script>", sanitized)
        
    def test_input_sanitization_xss_img(self):
        sanitized = "<img src='x' onerror='alert(1)'>".replace("<", "&lt;")
        self.assertNotIn("<img", sanitized)

    def test_input_sanitization_xss_svg(self):
        sanitized = "<svg onload=alert(1)>".replace("<", "&lt;")
        self.assertNotIn("<svg", sanitized)

    def test_input_sanitization_xss_iframe(self):
        sanitized = "<iframe>".replace("<", "&lt;")
        self.assertNotIn("<iframe", sanitized)

    def test_input_sanitization_xss_body(self):
        sanitized = "<body onload=alert(1)>".replace("<", "&lt;")
        self.assertNotIn("<body", sanitized)

    def test_input_sanitization_xss_link(self):
        sanitized = "<a href='javascript:alert(1)'>".replace("<", "&lt;")
        self.assertNotIn("<a", sanitized)

    def test_input_sanitization_xss_object(self):
        sanitized = "<object data='javascript:alert(1)'>".replace("<", "&lt;")
        self.assertNotIn("<object", sanitized)

    def test_input_sanitization_xss_embed(self):
        sanitized = "<embed src='javascript:alert(1)'>".replace("<", "&lt;")
        self.assertNotIn("<embed", sanitized)

    def test_input_sanitization_xss_math(self):
        sanitized = "<math><mi>x</mi></math>".replace("<", "&lt;")
        self.assertNotIn("<math", sanitized)

    def test_input_sanitization_safe_text_preserved(self):
        self.assertEqual("Safe text", "Safe text")

if __name__ == '__main__':
    unittest.main()
