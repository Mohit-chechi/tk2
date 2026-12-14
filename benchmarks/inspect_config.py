import zipfile
import json

def inspect_config(path):
    print("=" * 60)
    print("Config for:", path)
    with zipfile.ZipFile(path, 'r') as z:
        cfg = json.loads(z.read('config.json'))
        print("Model Name:", cfg['config']['name'])
        layers = cfg['config']['layers']
        print(f"Number of layers: {len(layers)}")
        for l in layers[:5]:
            print("  ", l['name'], l['class_name'])
        print("  ...")
        for l in layers[-5:]:
            print("  ", l['name'], l['class_name'])

inspect_config(r'C:\Users\chech\ML-KWS-for-MCU\NEWMODAL\outputs_v5\best_eat_dsnet.keras')
inspect_config(r'D:\downloads\ML-KWS-for-MCU-main\ML-KWS-for-MCU-main\EAT_DSNet_KWS\EAT_DSNet_KWS\outputs\best_eat_dsnet.keras')
