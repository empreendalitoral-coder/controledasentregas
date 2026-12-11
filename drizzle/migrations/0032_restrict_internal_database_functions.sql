REVOKE EXECUTE ON FUNCTION public.check_referral_payment_values() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.community_reply_same_room() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.guard_referral_payment() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_community_message_change() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.preserve_community_premium_activation() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.record_referral_payment() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_growth_metrics(integer) FROM anon;