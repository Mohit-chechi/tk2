import os
import time
import numpy as np
import tensorflow as tf

def benchmark_tflite(model_path, iterations=1000, warmup=50):
    print(f"Loading TFLite model from {model_path}...")
    interpreter = tf.lite.Interpreter(model_path=model_path)
    interpreter.allocate_tensors()
    
    input_details = interpreter.get_input_details()[0]
    output_details = interpreter.get_output_details()[0]
    
    input_shape = input_details['shape']
    input_dtype = input_details['dtype']
    
    print(f"Input shape: {input_shape}, dtype: {input_dtype}")
    dummy_input = np.random.randint(-128, 127, size=input_shape, dtype=input_dtype)
    
    # Warmup
    print(f"Running {warmup} warmup iterations...")
    for _ in range(warmup):
        interpreter.set_tensor(input_details['index'], dummy_input)
        interpreter.invoke()
    
    # Timed iterations
    print(f"Running {iterations} benchmark iterations...")
    latencies = []
    for _ in range(iterations):
        t0 = time.perf_counter()
        interpreter.set_tensor(input_details['index'], dummy_input)
        interpreter.invoke()
        _ = interpreter.get_tensor(output_details['index'])
        t1 = time.perf_counter()
        latencies.append((t1 - t0) * 1000.0) # ms
    
    latencies = np.array(latencies)
    mean_ms = np.mean(latencies)
    p95_ms = np.percentile(latencies, 95)
    min_ms = np.min(latencies)
    max_ms = np.max(latencies)
    
    print("=" * 60)
    print(f"RESULTS ({iterations} iterations, {warmup} warmup excluded):")
    print(f"Mean latency: {mean_ms:.3f} ms")
    print(f"p95 latency:  {p95_ms:.3f} ms")
    print(f"Min latency:  {min_ms:.3f} ms")
    print(f"Max latency:  {max_ms:.3f} ms")
    print("=" * 60)
    return mean_ms, p95_ms, min_ms, max_ms

if __name__ == "__main__":
    tflite_path = "/mnt/c/Users/chech/ML-KWS-for-MCU/NEWMODAL/outputs_v5/eat_dsnet_int8.tflite"
    benchmark_tflite(tflite_path, iterations=1000, warmup=50)
