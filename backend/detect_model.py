"""
Run this in your backend folder:
  python detect_model.py

It will tell you exactly which architecture your model uses.
"""
import torch

import os
model_path = os.path.join(os.path.dirname(__file__), 'models', 'skin_model_deploy.pth')

state = torch.load(model_path, map_location='cpu')

# Unwrap if nested
if isinstance(state, dict):
    if 'model_state_dict' in state:
        state = state['model_state_dict']
    elif 'state_dict' in state:
        state = state['state_dict']

keys = list(state.keys())
print(f"\nTotal layers: {len(keys)}")
print(f"\nFirst 5 keys:")
for k in keys[:5]:
    print(f"  {k}  → shape {state[k].shape}")

print(f"\nLast 3 keys:")
for k in keys[-3:]:
    print(f"  {k}  → shape {state[k].shape}")

# Detect architecture from key names
first = keys[0]
last  = keys[-1]

print("\n── Architecture Detection ──")
if 'layer1' in keys[2] or 'layer1' in first:
    print("✅ Architecture: ResNet (ResNet18 / ResNet50 / ResNet101)")
    # Detect ResNet depth from layer count
    if any('layer4' in k for k in keys):
        fc_weight = state.get('fc.weight', None)
        if fc_weight is not None:
            in_f = fc_weight.shape[1]
            if in_f == 512:
                print("   → Likely ResNet18 or ResNet34 (in_features=512)")
            elif in_f == 2048:
                print("   → Likely ResNet50, ResNet101, or ResNet152 (in_features=2048)")
elif 'features.0' in first:
    print("✅ Architecture: EfficientNet or VGG or MobileNet")
    if any('classifier.1' in k for k in keys):
        print("   → Likely EfficientNet-B0 to B7")
    elif any('classifier.6' in k for k in keys):
        print("   → Likely VGG16 or VGG19")
elif 'blocks' in str(keys[:10]):
    print("✅ Architecture: EfficientNet")
elif 'features' in first and 'classifier' in last:
    print("✅ Architecture: MobileNet or VGG")
elif 'conv1' in first:
    print("✅ Architecture: ResNet variant")
else:
    print(f"❓ Unknown — first key: {first}")

# Check output size (number of classes)
for k in reversed(keys):
    if 'weight' in k:
        shape = state[k].shape
        if len(shape) == 2:
            print(f"\n🎯 Output classes: {shape[0]}  (from layer: {k})")
            print(f"   Input features: {shape[1]}")
            break
