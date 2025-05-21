// import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
// import type {
//   User,
//   LoginUserPayload,
//   RegisterUserPayload,
//   FetchUserPayload,
// } from "../../models/User";

// import axios from "axios";

// interface AuthenticationSliceState {
//   loggedInUser: User | undefined;
//   profileUser: User | undefined;
//   loading: boolean;
//   error: boolean;
//   registerSuccess: boolean;
// }

// const initialState: AuthenticationSliceState = {
//   loggedInUser: undefined,
//   profileUser: undefined,
//   loading: false,
//   error: false,
//   registerSuccess: false,
// };

// export const loginUser = createAsyncThunk(
//   "users/login",
//   async (user: LoginUserPayload, thunkAPI) => {
//     try {
//       const req = await axios.post(
//         "http://localhost:2300/api/v1/book-lib/users/login",
//         user
//       );
//       const userData = req.data.user;
//       localStorage.setItem("userId", userData._id); // Already done
//       localStorage.setItem("user", JSON.stringify(userData)); // Add this
//       return userData;
//       // return req.data.user;
//     } catch (error) {
//       return thunkAPI.rejectWithValue(error);
//     }
//   }
// );

// export const registerUser = createAsyncThunk(
//   "users/register",
//   async (user: RegisterUserPayload, thunkAPI) => {
//     try {
//       const req = await axios.post(
//         "http://localhost:2300/api/v1/book-lib/users/register",
//         user
//       );
//       return req.data.user;
//     } catch (error) {
//       return thunkAPI.rejectWithValue(error);
//     }
//   }
// );

// export const fetchUser = createAsyncThunk(
//   "users/fetch",
//   async (payload: FetchUserPayload, thunkAPI) => {
//     try {
//       const req = await axios.get(
//         `http://localhost:2300/api/v1/book-lib/users/${payload.userId}`
//       );
//       const user = req.data.user;
//       console.log("Fetching user with ID:", payload.userId);
//       console.log("Response:", req.data);
//       return { user, property: payload.property };
//     } catch (error: any) {
//       const axiosError = error as import("axios").AxiosError;
//       console.error(
//         "Error fetching user:",
//         axiosError?.response?.data || axiosError.message
//       );
//       return thunkAPI.rejectWithValue(error);
//     }
//   }
// );

// export const AuthenticationSlice = createSlice({
//   name: "authentication",
//   initialState,
//   reducers: {
//     resetRegisterSuccess(state) {
//       state = {
//         ...state,
//         registerSuccess: false,
//       };
//       return state;
//     },
//     resetUser(state, action: PayloadAction<string>) {
//       state = {
//         ...state,
//         [action.payload]: undefined,
//       };
//       return state;
//     },
//     hydrateUser(state, action: PayloadAction<User>) {
//       state.loggedInUser = action.payload;
//     },
//   },
//   extraReducers: (builder) => {
//     //pending logic
//     builder.addCase(loginUser.pending, (state, action) => {
//       state = {
//         ...state,
//         error: false,
//         loading: true,
//       };
//       return state;
//     });

//     builder.addCase(registerUser.pending, (state, action) => {
//       state = {
//         ...state,
//         error: false,
//         loading: true,
//       };
//       return state;
//     });

//     builder.addCase(fetchUser.pending, (state, action) => {
//       state = {
//         ...state,
//         error: false,
//         loading: true,
//       };
//       return state;
//     });
//     //Resolved logic
//     builder.addCase(loginUser.fulfilled, (state, action) => {
//       // console.log("Payload received in fulfilled:", action.payload);
//       state = {
//         ...state,
//         loading: false,
//         loggedInUser: action.payload,
//       };
//       return state;
//     });

//     builder.addCase(registerUser.fulfilled, (state, action) => {
//       // console.log("Payload received in fulfilled:", action.payload);
//       state = {
//         ...state,
//         loading: false,
//         registerSuccess: true,
//       };
//       return state;
//     });

//     builder.addCase(fetchUser.fulfilled, (state, action) => {
//       console.log("Payload received in fulfilled:", action.payload.property);
//       state = {
//         ...state,
//         [action.payload.property]: action.payload.user,
//         loading: false,
//       };
//       return state;
//     });

//     //Rejected logic
//     builder.addCase(loginUser.rejected, (state, action) => {
//       state = {
//         ...state,
//         error: true,
//         loading: false,
//       };
//       return state;
//     });

//     builder.addCase(registerUser.rejected, (state, action) => {
//       state = {
//         ...state,
//         error: true,
//         loading: false,
//       };
//       return state;
//     });

//     builder.addCase(fetchUser.rejected, (state, action) => {
//       console.error("Failed to fetch user:", action.payload);
//       state = {
//         ...state,
//         error: true,
//         loading: false,
//       };
//       return state;
//     });
//   },
// });

// export const { resetRegisterSuccess, resetUser, hydrateUser } =
//   AuthenticationSlice.actions;
// export default AuthenticationSlice.reducer;
