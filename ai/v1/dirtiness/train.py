from ultralytics import YOLO

model = YOLO("yolov8n-cls.pt")

model.train(data="../../dataset2", epochs=50, imgsz=640, degrees=15, translate=0.1, scale=0.1, fliplr=0.5, hsv_v=0.4)
