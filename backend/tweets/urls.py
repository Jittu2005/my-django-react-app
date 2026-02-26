from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register_view, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('me/', views.current_user, name='current_user'),
    path('tweets/', views.tweets_view, name='tweets'),
    path('tweets/<int:tweet_id>/', views.delete_tweet, name='delete_tweet'),
]