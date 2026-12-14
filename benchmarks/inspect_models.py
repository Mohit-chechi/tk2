import os
import zipfile
import h5py
import tempfile
import json

def count_h5_params(h5_path):
    total_params = 0
    trainable_params = 0
    with h5py.File(h5_path, 'r') as f:
        def visitor(name, node):
            nonlocal total_params
            if isinstance(node, h5py.Dataset):
                total_params += node.size
        f.visititems(visitor)
    return total_params

def inspect_keras(path):
    size_bytes = os.path.getsize(path)
    with zipfile.ZipFile(path, 'r') as z:
        with tempfile.NamedTemporaryFile(suffix='.h5', delete=False) as tmp:
            tmp.write(z.read('model.weights.h5'))
            tmp_path = tmp.name
        try:
            params = count_h5_params(tmp_path)
        finally:
            os.remove(tmp_path)
        
        cfg = json.loads(z.read('config.json'))
    return size_bytes, params, cfg

def main():
    models = {
        'D_repo_best_eat_dsnet_keras': r'/mnt/d/downloads/ML-KWS-for-MCU-main/ML-KWS-for-MCU-main/EAT_DSNet_KWS/EAT_DSNet_KWS/outputs/best_eat_dsnet.keras',
        'D_repo_final_eat_dsnet_keras': r'/mnt/d/downloads/ML-KWS-for-MCU-main/ML-KWS-for-MCU-main/EAT_DSNet_KWS/EAT_DSNet_KWS/outputs/final_eat_dsnet.keras',
        'C_repo_outputs_v5_best_eat_dsnet_keras': r'/mnt/c/Users/chech/ML-KWS-for-MCU/NEWMODAL/outputs_v5/best_eat_dsnet.keras',
        'C_repo_outputs_v5_final_eat_dsnet_keras': r'/mnt/c/Users/chech/ML-KWS-for-MCU/NEWMODAL/outputs_v5/final_eat_dsnet.keras',
        'C_repo_outputs_v5_eat_dsnet_int8_tflite': r'/mnt/c/Users/chech/ML-KWS-for-MCU/NEWMODAL/outputs_v5/eat_dsnet_int8.tflite',
    }

    results = {}
    for name, p in models.items():
        if not os.path.exists(p):
            results[name] = {'exists': False, 'path': p}
            continue
        size_b = os.path.getsize(p)
        size_kb = size_b / 1024.0
        if p.endswith('.keras'):
            _, params, cfg = inspect_keras(p)
            results[name] = {
                'exists': True,
                'path': p,
                'size_bytes': size_b,
                'size_kb': size_kb,
                'params': params,
            }
        elif p.endswith('.tflite'):
            results[name] = {
                'exists': True,
                'path': p,
                'size_bytes': size_b,
                'size_kb': size_kb,
            }

    print(json.dumps(results, indent=2))

if __name__ == '__main__':
    main()
