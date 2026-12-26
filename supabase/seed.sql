-- Local development only. All three demo accounts use the password "campus-crave-local".
select private.create_demo_users(extensions.crypt('campus-crave-local', extensions.gen_salt('bf')));
