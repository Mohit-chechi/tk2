import os
import zipfile
import h5py
import tempfile

def inspect(keras_path):
    print("=" * 60)
    print("Inspecting:", keras_path)
    with zipfile.ZipFile(keras_path, 'r') as z:
        with tempfile.NamedTemporaryFile(suffix='.h5', delete=False) as tmp:
            tmp.write(z.read('model.weights.h5'))
            tmp_path = tmp.name
        try:
            with h5py.File(tmp_path, 'r') as f:
                total_params = 0
                trainable_params = 0
                optimizer_params = 0
                
                # Check root keys
                print("Root keys:", list(f.keys()))
                
                def visitor(name, node):
                    nonlocal total_params, trainable_params, optimizer_params
                    if isinstance(node, h5py.Dataset):
                        total_params += node.size
                        # check if under optimizer
                        if 'optimizer' in name:
                            optimizer_params += node.size
                        else:
                            trainable_params += node.size
                        # print some datasets
                        if 'stem' in name or 'final' in name or 'total' in name:
                            print(f"  {name}: shape={node.shape}, size={node.size}")
                
                f.visititems(visitor)
                print(f"Total entries: {total_params}")
                print(f"Optimizer entries: {optimizer_params}")
                print(f"Model entries: {trainable_params}")
        finally:
            os.remove(tmp_path)

inspect('/mnt/c/Users/chech/ML-KWS-for-MCU/NEWMODAL/outputs_v5/best_eat_dsnet.keras')
inspect('/mnt/d/downloads/ML-KWS-for-MCU-main/ML-KWS-for-MCU-main/EAT_DSNet_KWS/EAT_DSNet_KWS/outputs/best_eat_dsnet.keras')
