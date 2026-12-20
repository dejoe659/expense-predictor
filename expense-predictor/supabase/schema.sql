create table expenses(id uuid primary key default gen_random_uuid(),user_id uuid not null default auth.uid() references auth.users on delete cascade,
name text not null,amount numeric(12,2) not null check(amount>0),category text not null check(category in('Food','Transportation','Education','Shopping','Entertainment','Bills')),date date not null,created_at timestamptz default now());
create table budgets(user_id uuid not null default auth.uid() references auth.users on delete cascade,category text not null,amount numeric(12,2) not null check(amount>=0),primary key(user_id,category));
alter table expenses enable row level security;alter table budgets enable row level security;
create policy "own expenses" on expenses for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "own budgets" on budgets for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
