import os
os.environ['CUDA_VISIBLE_DEVICES'] = '-1'
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
import sys

# Add C_repo NEWMODAL to path to import custom layers
sys.path.insert(0, '/mnt/c/Users/chech/ML-KWS-for-MCU/NEWMODAL')
import keras
import model as newmodal_model

c_keras = '/mnt/c/Users/chech/ML-KWS-for-MCU/NEWMODAL/outputs_v5/best_eat_dsnet.keras'
print('=== Loading C repo model ===')
try:
    m_c = keras.models.load_model(c_keras, compile=False)
    print('C model loaded successfully!')
    print('C total params:', m_c.count_params())
    trainable_c = sum([keras.ops.size(w) for w in m_c.trainable_weights])
    non_trainable_c = sum([keras.ops.size(w) for w in m_c.non_trainable_weights])
    print(f'Trainable: {trainable_c}, Non-trainable: {non_trainable_c}')
except Exception as e:
    print('Error loading C model:', e)

sys.path.pop(0)
sys.path.insert(0, '/mnt/d/downloads/ML-KWS-for-MCU-main/ML-KWS-for-MCU-main/EAT_DSNet_KWS/EAT_DSNet_KWS')
import model as d_model

d_keras = '/mnt/d/downloads/ML-KWS-for-MCU-main/ML-KWS-for-MCU-main/EAT_DSNet_KWS/EAT_DSNet_KWS/outputs/best_eat_dsnet.keras'
print('=== Loading D repo model ===')
try:
    m_d = keras.models.load_model(d_keras, compile=False)
    print('D model loaded successfully!')
    print('D total params:', m_d.count_params())
    trainable_d = sum([keras.ops.size(w) for w in m_d.trainable_weights])
    non_trainable_d = sum([keras.ops.size(w) for w in m_d.non_trainable_weights])
    print(f'Trainable: {trainable_d}, Non-trainable: {non_trainable_d}')
except Exception as e:
    print('Error loading D model:', e)
