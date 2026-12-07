from ultralytics import YOLO

model = YOLO("../dragon_fruit/weights.pt")
print("Dragon Fruit YOLO26 model loaded successfully!")
print("Classes:", model.names)
