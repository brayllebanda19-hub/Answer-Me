<?php

namespace App\Http\Controllers\Authentication;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request)
    {

        $field = $request->validate([
            'full_name' => 'required|string|max:255',
            'email'      => 'required|string|email|max:100|unique:users,email',
            'password'   => 'required|string|min:8|confirmed',
            'role' => 'required',
        ]);

        try {
            DB::beginTransaction();

            // Create user
            $user = User::create([
                'full_name' => $field['full_name'],
                'email' => $field['email'],
                'password' => Hash::make($field['password']),
                'role' => $field['role'],
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Registration successful.',
                'data' => [
                    'user' => [
                        'id' => $user->id,
                        'full_name' => $user->full_name,
                        'email' => $user->email,
                        'role' => $user->role,
                    ]
                ]
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Registration failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function login(Request $request)
    {

        $request->validate([
            'email' => 'required|email',
        ]);


        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'errors' => [
                    'email' => ["Incorrect Email or Password. Please try again."]
                ]
            ], 401);
        }

        // Check if password is correct
        if (!Hash::check($request->password, $user->password)) {
            return response()->json([
                'success' => false,
                'errors' => [
                    'email' => ["Incorrect Email or Password. Please try again."]
                ]
            ], 401);
        }

        // Create token
        $token = $user->createToken($user->full_name);

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'user' => [
                    'id' => $user->id,
                    'full_name' => $user->full_name,
                    'email' => $user->email,
                    'role' => $user->role,
                ],
                'token' => $token->plainTextToken,
            ]
        ], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout successful'
        ], 200);
    }
}
