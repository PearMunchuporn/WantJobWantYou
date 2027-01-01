from pathlib import Path
from onnxruntime.quantization import QuantType, quantize_dynamic

folder = Path("models/all-MiniLM-L6-v2")
big = folder / "model.onnx"
small = folder / "small.onnx"
quantize_dynamic(big, small, weight_type=QuantType.QInt8)
small.replace(big)
print(f"Small model ready: {big.stat().st_size // 1_000_000} MB")