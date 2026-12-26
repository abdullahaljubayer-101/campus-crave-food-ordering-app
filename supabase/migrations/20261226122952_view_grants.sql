-- New views get every right by default. These two are only for reading.
revoke all on public.menu, public.loan_balances from anon, authenticated;
grant select on public.menu to anon, authenticated;
grant select on public.loan_balances to authenticated;
