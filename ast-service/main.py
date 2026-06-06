from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from analyzer import analyze_code

app = FastAPI()

from typing import List, Optional

class TestCaseRequest(BaseModel):
    inputData: Optional[str] = ""
    expectedOutput: Optional[str] = ""
    isHidden: Optional[bool] = False

class CodeRequest(BaseModel):
    code: str
    test_cases: Optional[List[TestCaseRequest]] = None

@app.get("/")
async def root():
    return {"status": "ok", "service": "SmartAlgo AST Analyzer"}

@app.post("/analyze")
async def analyze(request: CodeRequest):
    if not request.code.strip():
        raise HTTPException(status_code=400, detail="Код не може бути порожнім")
    
    tcs = [tc.dict() for tc in request.test_cases] if request.test_cases else None
    result = analyze_code(request.code, tcs)
    
    if "error" in result:
        return {"is_valid": False, "error": result["error"]}
    
    return result

@app.get("/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
