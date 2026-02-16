
-- Add group chat columns to chats table
ALTER TABLE public.chats 
ADD COLUMN IF NOT EXISTS is_group boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS group_name text,
ADD COLUMN IF NOT EXISTS group_avatar_url text;

-- Make participant columns nullable for group chats
ALTER TABLE public.chats ALTER COLUMN participant_1 DROP NOT NULL;
ALTER TABLE public.chats ALTER COLUMN participant_2 DROP NOT NULL;

-- Create chat_members table for group chat membership
CREATE TABLE IF NOT EXISTS public.chat_members (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id uuid NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  joined_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(chat_id, user_id)
);

-- Enable RLS
ALTER TABLE public.chat_members ENABLE ROW LEVEL SECURITY;

-- RLS: users can see members of chats they belong to
CREATE POLICY "Users can view members of their chats"
ON public.chat_members FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.chat_members cm 
    WHERE cm.chat_id = chat_members.chat_id AND cm.user_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1 FROM public.chats c
    WHERE c.id = chat_members.chat_id 
    AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
  )
);

-- RLS: authenticated users can insert members (for creating groups)
CREATE POLICY "Users can add members to group chats"
ON public.chat_members FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- RLS: users can leave chats (delete their own membership)
CREATE POLICY "Users can leave chats"
ON public.chat_members FOR DELETE
USING (user_id = auth.uid());

-- Update chats RLS to also allow group chat participants
DROP POLICY IF EXISTS "Users can view their own chats" ON public.chats;
CREATE POLICY "Users can view their own chats"
ON public.chats FOR SELECT
USING (
  (participant_1 = auth.uid() OR participant_2 = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.chat_members cm 
    WHERE cm.chat_id = chats.id AND cm.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Users can create chats" ON public.chats;
CREATE POLICY "Users can create chats"
ON public.chats FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Users can update their own chats" ON public.chats;
CREATE POLICY "Users can update their own chats"
ON public.chats FOR UPDATE
USING (
  (participant_1 = auth.uid() OR participant_2 = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.chat_members cm 
    WHERE cm.chat_id = chats.id AND cm.user_id = auth.uid()
  )
);

-- Update messages RLS to support group chats
DROP POLICY IF EXISTS "Users can view messages in their chats" ON public.messages;
CREATE POLICY "Users can view messages in their chats"
ON public.messages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.chats c
    WHERE c.id = messages.chat_id 
    AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
  )
  OR EXISTS (
    SELECT 1 FROM public.chat_members cm
    WHERE cm.chat_id = messages.chat_id AND cm.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Users can send messages in their chats" ON public.messages;
CREATE POLICY "Users can send messages in their chats"
ON public.messages FOR INSERT
WITH CHECK (
  auth.uid() = sender_id 
  AND (
    EXISTS (
      SELECT 1 FROM public.chats c
      WHERE c.id = messages.chat_id 
      AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM public.chat_members cm
      WHERE cm.chat_id = messages.chat_id AND cm.user_id = auth.uid()
    )
  )
);

-- Enable realtime for chat_members
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_members;
