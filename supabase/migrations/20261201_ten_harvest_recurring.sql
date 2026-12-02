-- Build31: Ten Harvest Festival repeats every year from Dec 1 00:00 through Dec 31 23:59:59.
-- Apply this migration in the MEDIEVALBASE Supabase SQL Editor.
update public.events
set title='Ten収穫祭',
    starts_at=make_date(extract(year from now())::int,12,1)::timestamptz,
    ends_at=(make_date(extract(year from now())::int,12,31)::timestamptz + interval '1 day' - interval '1 millisecond'),
    definition=jsonb_set(
      jsonb_set(coalesce(definition,'{}'::jsonb),'{featured_dragon}','"ten"'::jsonb,true),
      '{festival_window}','{"start":"12-01T00:00:00","end":"12-31T23:59:59","recurring":"yearly"}'::jsonb,true
    )
where id='ten-triad-festival';

-- Purchase availability is calendar-based rather than a one-time 30-day window.
create or replace function public.arena_event_purchase(p_item_key text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  uid uuid:=auth.uid(); ev public.events; item jsonb; price integer; lim integer; bought integer; locked_user uuid;
begin
  if uid is null then raise exception 'login required'; end if;
  if extract(month from now())<>12 then raise exception 'Ten Harvest Festival is held from December 1 through December 31'; end if;
  select user_id into locked_user from public.arena_profiles where user_id=uid for update;
  select * into ev from public.events where id='ten-triad-festival';
  if not found then raise exception 'event unavailable'; end if;
  select value into item from jsonb_array_elements(ev.definition->'shop') where value->>'id'=p_item_key;
  if item is null then raise exception 'item unavailable'; end if;
  price:=(item->>'price_gems')::int; lim:=(item->>'limit')::int;
  select quantity into bought from public.arena_event_purchases where user_id=uid and event_id=ev.id and item_key=p_item_key;
  if coalesce(bought,0)>=lim then raise exception 'purchase limit reached'; end if;
  update public.arena_profiles set gems=gems-price where user_id=uid and gems>=price;
  if not found then raise exception 'not enough gems'; end if;
  insert into public.arena_event_purchases(user_id,event_id,item_key,quantity)
  values(uid,ev.id,p_item_key,1)
  on conflict(user_id,event_id,item_key) do update set quantity=arena_event_purchases.quantity+1;
  insert into public.arena_inventory(user_id,item_key,quantity)
  values(uid,p_item_key,1)
  on conflict(user_id,item_key) do update set quantity=arena_inventory.quantity+1;
  return jsonb_build_object('item_key',p_item_key,'gems_spent',price,'festival','ten-harvest');
end $$;
revoke all on function public.arena_event_purchase(text) from public;
grant execute on function public.arena_event_purchase(text) to authenticated;
