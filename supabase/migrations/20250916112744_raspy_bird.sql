/*
  # Create function to check user payment status

  1. New Functions
    - `get_user_payment_status` - RPC function to check if user has paid
    - Returns boolean indicating payment status

  2. Security
    - Function can only be called by authenticated users
    - Users can only check their own payment status

  3. Usage
    - Used by frontend to verify payment status during login
*/

-- Create function to get user payment status
CREATE OR REPLACE FUNCTION get_user_payment_status(user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if the requesting user is the same as the user_id parameter
  IF auth.uid() != user_id THEN
    RAISE EXCEPTION 'Access denied: You can only check your own payment status';
  END IF;

  -- Return the has_paid status from auth.users
  RETURN (
    SELECT COALESCE(has_paid, false)
    FROM auth.users
    WHERE id = user_id
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_user_payment_status(uuid) TO authenticated;