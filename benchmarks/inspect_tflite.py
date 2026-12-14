import os

tflite_path = r'C:\Users\chech\ML-KWS-for-MCU\NEWMODAL\outputs_v5\eat_dsnet_int8.tflite'
print('TFLite path:', tflite_path)
print('Exists:', os.path.exists(tflite_path))
size_bytes = os.path.getsize(tflite_path)
size_kb = size_bytes / 1024.0
print(f'Size: {size_bytes} bytes ({size_kb:.2f} KB)')

# Check header
with open(tflite_path, 'rb') as f:
    header = f.read(16)
    print('Header:', header)
    print('Magic TFL3:', b'TFL3' in header or b'TFL3' in f.read(100))
