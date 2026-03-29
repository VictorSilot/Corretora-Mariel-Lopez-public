-- Fix: Restrict access to property owner columns
-- Only authenticated users with admin or corretor role should see owner data

-- Create a public view that excludes sensitive owner information
CREATE OR REPLACE VIEW public.properties_public AS
SELECT 
  id, 
  title, 
  description, 
  price, 
  address, 
  city, 
  state, 
  neighborhood, 
  zipcode, 
  property_type, 
  operation_type,
  status, 
  area_total, 
  area_built, 
  bedrooms, 
  bathrooms,
  parking_spots, 
  features, 
  images, 
  internal_code,
  featured, 
  created_at, 
  updated_at
  -- Intentionally excluding: owner_name, owner_phone, owner_email
FROM public.properties;

-- Grant public access to the view
GRANT SELECT ON public.properties_public TO anon;
GRANT SELECT ON public.properties_public TO authenticated;

-- Revoke direct SELECT on owner columns from anon role
-- This prevents unauthenticated users from querying owner data directly
REVOKE SELECT (owner_name, owner_phone, owner_email) ON public.properties FROM anon;

-- Add a comment explaining the security model
COMMENT ON VIEW public.properties_public IS 'Public view of properties without sensitive owner contact information. Use this view for public-facing queries.';