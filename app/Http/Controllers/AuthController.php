<?php

namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\User;
use App\Models\UserNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'first_name'     => 'required|string|max:255',
            'last_name'      => 'required|string|max:255',
            'middle_initial' => 'nullable|string|max:5',
            'email'          => 'required|email|unique:users,email',
            'phone'          => 'required|string|max:20',
            'password'       => ['required', 'confirmed', Password::min(8)],
            'city'           => 'required|string',
            'province'       => 'required|string',
            'address'        => 'nullable|string',
            'gender'         => 'nullable|string',
            'birthdate'      => 'nullable|date',
        ]);

        $user = User::create([
            'name'           => $request->first_name . ' ' . $request->last_name,
            'first_name'     => $request->first_name,
            'last_name'      => $request->last_name,
            'middle_initial' => $request->middle_initial,
            'email'          => $request->email,
            'phone'          => $request->phone,
            'password'       => Hash::make($request->password),
            'city'           => $request->city,
            'province'       => $request->province,
            'address'        => $request->address,
            'gender'         => $request->gender,
            'birthdate'      => $request->birthdate,
        ]);

        // Create a cart for the new user
        Cart::create(['user_id' => $user->id]);

        // Welcome notification
        UserNotification::create([
            'user_id' => $user->id,
            'title'   => 'Welcome to MusicZone!',
            'message' => "Hi {$user->first_name}! Your account is ready. Start exploring our collection.",
            'type'    => 'success',
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Registration successful',
            'token'   => $token,
            'user'    => $user
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $user  = Auth::user();
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'token'   => $token,
            'user'    => $user
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'first_name'     => 'sometimes|string|max:255',
            'last_name'      => 'sometimes|string|max:255',
            'middle_initial' => 'nullable|string|max:5',
            'phone'          => 'sometimes|string|max:20',
            'city'           => 'sometimes|string',
            'province'       => 'sometimes|string',
            'address'        => 'nullable|string',
            'gender'         => 'nullable|string',
            'birthdate'      => 'nullable|date',
            'email'          => 'sometimes|email|unique:users,email,' . $user->id,
        ]);

        $user->update($request->except('profile_picture', 'password', 'password_confirmation'));

        if ($request->first_name || $request->last_name) {
            $user->name = ($request->first_name ?? $user->first_name) . ' ' . ($request->last_name ?? $user->last_name);
            $user->save();
        }

        return response()->json(['message' => 'Profile updated', 'user' => $user->fresh()]);
    }

    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'password'         => ['required', 'confirmed', Password::min(8)],
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json(['message' => 'Current password is incorrect'], 422);
        }

        $user->update(['password' => Hash::make($request->password)]);

        return response()->json(['message' => 'Password updated successfully']);
    }

    public function uploadAvatar(Request $request)
    {
        $request->validate([
            'profile_picture' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
        ]);

        $user = $request->user();

        if ($user->profile_picture) {
            Storage::disk('public')->delete($user->profile_picture);
        }

        $path = $request->file('profile_picture')->store('avatars', 'public');
        $user->update(['profile_picture' => $path]);

        return response()->json([
            'message'         => 'Avatar uploaded',
            'profile_picture' => $path,
            'user'            => $user->fresh(),
            'url'             => asset('storage/' . $path),
        ]);
    }
}
