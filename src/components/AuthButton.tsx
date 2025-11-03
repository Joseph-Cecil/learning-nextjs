import { useSession, signIn, signOut } from "next-auth/react";


export function AuthButton() {
  const { data: session } = useSession();

  if (session) {
    return (
      <>
        <span className="text-gray-800 font-medium">
          Welcome, {session.user?.name}
        </span>
        <button
          onClick={() => signOut()}
          className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition-colors duration-200"
          aria-label="Sign Out"
        >
          Sign Out
        </button>
      </>
    );
  }

  return (
      <button
        onClick={() => signIn()}
        className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200"
        aria-label="Sign In"
      >
        Sign In
      </button>
  );
}