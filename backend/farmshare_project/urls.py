from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static
import os

# Serve index.html directly from backend folder
def serve_index(request):
    from django.http import HttpResponse
    index_path = os.path.join(settings.BASE_DIR, 'templates', 'index.html')
    with open(index_path, 'r', encoding='utf-8') as f:
        return HttpResponse(f.read())

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('farmshare.urls')),
    path('', serve_index),  # Serve HTML directly
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)