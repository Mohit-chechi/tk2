import os

c_fp32 = r"C:\Users\chech\ML-KWS-for-MCU\NEWMODAL\outputs_v5\best_eat_dsnet.keras"
c_int8 = r"C:\Users\chech\ML-KWS-for-MCU\NEWMODAL\outputs_v5\eat_dsnet_int8.tflite"
c_final_fp32 = r"C:\Users\chech\ML-KWS-for-MCU\NEWMODAL\outputs_v5\final_eat_dsnet.keras"

d_fp32 = r"D:\downloads\ML-KWS-for-MCU-main\ML-KWS-for-MCU-main\EAT_DSNet_KWS\EAT_DSNet_KWS\outputs\best_eat_dsnet.keras"
d_final_fp32 = r"D:\downloads\ML-KWS-for-MCU-main\ML-KWS-for-MCU-main\EAT_DSNet_KWS\EAT_DSNet_KWS\outputs\final_eat_dsnet.keras"

files = [
    ("FP32 Checkpoint (Benchmark Best)", c_fp32),
    ("FP32 Checkpoint (Benchmark Final)", c_final_fp32),
    ("INT8 Quantized Artifact (Benchmark)", c_int8),
    ("FP32 Checkpoint (D: repo copy Best)", d_fp32),
    ("FP32 Checkpoint (D: repo copy Final)", d_final_fp32),
]

fp32_size = os.path.getsize(c_fp32)
int8_size = os.path.getsize(c_int8)

print("Exact measurements:")
for label, path in files:
    if os.path.exists(path):
        sz = os.path.getsize(path)
        sz_kb = sz / 1024.0
        ratio = fp32_size / sz if "INT8" in label else 1.0
        print(f"{label}:")
        print(f"  Path: {path}")
        print(f"  Bytes: {sz}")
        print(f"  KB: {sz_kb:.2f} KB ({sz_kb:.6f} KB)")
        if "INT8" in label:
            print(f"  Ratio vs FP32 (best_eat_dsnet.keras): {ratio:.4f}x")

print("\nWeight Memory:")
params = 189026
fp32_weight_mem = params * 4
int8_weight_mem = params * 1
print(f"Params: {params}")
print(f"FP32 Weight Mem: {fp32_weight_mem} bytes ({fp32_weight_mem/1024.0:.2f} KB)")
print(f"INT8 Weight Mem: {int8_weight_mem} bytes ({int8_weight_mem/1024.0:.2f} KB)")
print(f"Ratio Weight Mem: {fp32_weight_mem / int8_weight_mem:.4f}x")
