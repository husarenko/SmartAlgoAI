import ast
import hashlib
import json
import io
import contextlib
import sys

class ASTNormalizer(ast.NodeTransformer):
    def __init__(self):
        self.name_map = {}
        self.counter = 0

    def _get_mapped_name(self, original_name):
        if original_name not in self.name_map:
            self.name_map[original_name] = f"var_{self.counter}"
            self.counter += 1
        return self.name_map[original_name]

    def visit_Name(self, node):
        if isinstance(node.ctx, (ast.Store, ast.Load)):
            node.id = "VAR" 
        return self.generic_visit(node)

    def visit_arg(self, node):
        node.arg = "ARG"
        return self.generic_visit(node)

def get_ast_structure(code: str):
    try:
        tree = ast.parse(code)
        return ast_to_dict(tree)
    except SyntaxError as e:
        return {"error": f"Syntax error at line {e.lineno}: {e.msg}"}

def ast_to_dict(node):
    if isinstance(node, ast.AST):
        fields = {}
        for field, value in ast.iter_fields(node):
            if isinstance(value, list):
                fields[field] = [ast_to_dict(item) for item in value]
            else:
                fields[field] = ast_to_dict(value)
        
        return {
            "type": node.__class__.__name__,
            **fields
        }
    return str(node)

def generate_signature(code: str):
    try:
        tree = ast.parse(code)
        normalizer = ASTNormalizer()
        normalized_tree = normalizer.visit(tree)
        
        struct_str = ast.dump(normalized_tree, annotate_fields=False)
        return hashlib.sha256(struct_str.encode()).hexdigest()
    except Exception:
        return None

def execute_code_for_testcase(code: str, input_data: str):
    stdout_buffer = io.StringIO()
    stderr_buffer = io.StringIO()
    stdin_buffer = io.StringIO(input_data)
    
    error = None
    success = True
    
    orig_stdin = sys.stdin
    orig_stdout = sys.stdout
    orig_stderr = sys.stderr
    
    try:
        sys.stdin = stdin_buffer
        sys.stdout = stdout_buffer
        sys.stderr = stderr_buffer
        
        exec_globals = {"__builtins__": __builtins__}
        exec(code, exec_globals)
        
        if "solve" in exec_globals and callable(exec_globals["solve"]):
            exec_globals["solve"]()
    except Exception as e:
        success = False
        error = str(e)
        stderr_buffer.write(f"\n[RUNTIME ERROR]: {error}")
    finally:
        sys.stdin = orig_stdin
        sys.stdout = orig_stdout
        sys.stderr = orig_stderr
        
    return {
        "stdout": stdout_buffer.getvalue(),
        "stderr": stderr_buffer.getvalue(),
        "error": error,
        "success": success
    }

def execute_code(code: str):
    f = io.StringIO()
    error = None
    success = True
    
    orig_stdin = sys.stdin
    
    with contextlib.redirect_stdout(f), contextlib.redirect_stderr(f):
        try:
            sys.stdin = io.StringIO("") # Empty input to prevent blocking on input()
            exec_globals = {"__builtins__": __builtins__}
            exec(code, exec_globals)
            
            if "solve" in exec_globals and callable(exec_globals["solve"]):
                exec_globals["solve"]()
        except Exception as e:
            success = False
            error = str(e)
            print(f"\n[RUNTIME ERROR]: {error}")
        finally:
            sys.stdin = orig_stdin
    
    return {
        "stdout": f.getvalue(),
        "error": error,
        "success": success
    }

def analyze_code(code: str, test_cases=None):
    structure = get_ast_structure(code)
    if "error" in structure:
        return structure

    signature = generate_signature(code)
    
    if test_cases:
        execution_results = []
        all_passed = True
        for idx, tc in enumerate(test_cases):
            input_str = tc.get("inputData", "") if isinstance(tc, dict) else tc.get("input_data", "")
            expected_str = tc.get("expectedOutput", "") if isinstance(tc, dict) else tc.get("expected_output", "")
            is_hidden = tc.get("isHidden", False) if isinstance(tc, dict) else tc.get("is_hidden", False)
            
            res = execute_code_for_testcase(code, input_str)
            actual_str = res["stdout"].strip()
            expected_clean = expected_str.strip()
            
            passed = (actual_str == expected_clean)
            if not passed:
                all_passed = False
                
            execution_results.append({
                "test_case_index": idx,
                "input": input_str,
                "expected": expected_clean,
                "actual": actual_str,
                "success": res["success"],
                "error": res["error"] or (res["stderr"].strip() if not res["success"] else None),
                "passed": passed,
                "isHidden": is_hidden
            })
        
        summary = {
            "stdout": execution_results[0]["actual"] if execution_results else "",
            "error": execution_results[0]["error"] if execution_results and not execution_results[0]["passed"] else None,
            "success": all(r["success"] for r in execution_results),
            "test_cases": execution_results,
            "all_passed": all_passed
        }
    else:
        summary = execute_code(code)
        summary["all_passed"] = summary["success"]
        summary["test_cases"] = []
    
    return {
        "signature": signature,
        "structure": structure,
        "execution": summary,
        "is_valid": True
    }
