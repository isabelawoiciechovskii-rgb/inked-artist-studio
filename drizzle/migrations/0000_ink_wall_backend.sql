CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, nome text NOT NULL, amail text NOT NULL, tipo text NOT NULL DEFAULT 'tatuado' CHECK (tipo IN ('tatuado','tatuador')), telefone text NOT NULL DEFAULT '', idade integer, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, UPDATE ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_read ON public.profiles FOR SELECT TO authenticated USING (id=(select auth.uid()));
CREATE POLICY profiles_update ON public.profiles FOR UPDATE TO authenticated USING (id=(select auth.uid())) WITH CHECK (id=(select auth.uid()));
CREATE FUNCTION public.create_ink_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN INSERT INTO public.profiles(id,nome,amail,tipo,telefone,idade) VALUES (NEW.id,left(coalesce(NEW.raw_user_meta_data->>'nome','Usuário'),100),NEW.email,CASE WHEN NEW.raw_user_meta_data->>'tipo'='tatuador' THEN 'tatuador' ELSE 'tatuado' END,left(coalesce(NEW.raw_user_meta_data->>'telefone',''),30),CASE WHEN NEW.raw_user_meta_data->>'idade' ~ '^[0-9]{1,3}$' THEN (NEW.raw_user_meta_data->>'idade')::integer ELSE NULL END); RETURN NEW; END $$;
REVOKE EXECUTE ON FUNCTION public.create_ink_profile() FROM public,anon,authenticated;
CREATE TRIGGER create_ink_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_ink_profile();
CREATE TABLE public.tatuadores (_id text PRIMARY KEY DEFAULT gen_random_uuid()::text, owner_id uuid UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE, "UsuarioId" jsonb NOT NULL, bio text NOT NULL DEFAULT '', especialidafdes text[] NOT NULL DEFAULT '{}', estudio jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.tatuadores TO anon; GRANT SELECT,INSERT,UPDATE,DELETE ON public.tatuadores TO authenticated; GRANT ALL ON public.tatuadores TO service_role;
ALTER TABLE public.tatuadores ENABLE ROW LEVEL SECURITY;
CREATE POLICY tatuadores_read ON public.tatuadores FOR SELECT TO anon,authenticated USING (true);
CREATE POLICY tatuadores_insert ON public.tatuadores FOR INSERT TO authenticated WITH CHECK(owner_id=(select auth.uid()));
CREATE POLICY tatuadores_update ON public.tatuadores FOR UPDATE TO authenticated USING(owner_id=(select auth.uid())) WITH CHECK(owner_id=(select auth.uid()));
CREATE POLICY tatuadores_delete ON public.tatuadores FOR DELETE TO authenticated USING(owner_id=(select auth.uid()));
CREATE TABLE public.portfolios (_id text PRIMARY KEY DEFAULT gen_random_uuid()::text, "tatuadorId" text NOT NULL REFERENCES public.tatuadores(_id) ON DELETE CASCADE, titulo text NOT NULL, descricao text NOT NULL DEFAULT '', "imagemUrl" text NOT NULL DEFAULT '', estilo text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.portfolios TO anon; GRANT SELECT,INSERT,UPDATE,DELETE ON public.portfolios TO authenticated; GRANT ALL ON public.portfolios TO service_role;
ALTER TABLE public.portfolios ENABLE ROW LEVEL SECURITY;
CREATE POLICY portfolios_read ON public.portfolios FOR SELECT TO anon,authenticated USING(true);
CREATE POLICY portfolios_insert ON public.portfolios FOR INSERT TO authenticated WITH CHECK("tatuadorId" IN (SELECT _id FROM public.tatuadores WHERE owner_id=(select auth.uid())));
CREATE POLICY portfolios_update ON public.portfolios FOR UPDATE TO authenticated USING("tatuadorId" IN (SELECT _id FROM public.tatuadores WHERE owner_id=(select auth.uid()))) WITH CHECK("tatuadorId" IN (SELECT _id FROM public.tatuadores WHERE owner_id=(select auth.uid())));
CREATE POLICY portfolios_delete ON public.portfolios FOR DELETE TO authenticated USING("tatuadorId" IN (SELECT _id FROM public.tatuadores WHERE owner_id=(select auth.uid())));
CREATE INDEX portfolios_artist_idx ON public.portfolios("tatuadorId",created_at);
CREATE TABLE public.mensagens (_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "tatuadorId" text NOT NULL REFERENCES public.tatuadores(_id) ON DELETE CASCADE, "clienteId" uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE, autor text NOT NULL CHECK(autor IN ('tatuado','tatuador')), texto text NOT NULL CHECK(length(texto) BETWEEN 1 AND 4000), data timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT ON public.mensagens TO authenticated; GRANT ALL ON public.mensagens TO service_role;
ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;
CREATE POLICY mensagens_read ON public.mensagens FOR SELECT TO authenticated USING("clienteId"=(select auth.uid()) OR "tatuadorId" IN (SELECT _id FROM public.tatuadores WHERE owner_id=(select auth.uid())));
CREATE POLICY mensagens_insert ON public.mensagens FOR INSERT TO authenticated WITH CHECK(sender_id=(select auth.uid()) AND ((autor='tatuado' AND "clienteId"=(select auth.uid())) OR (autor='tatuador' AND "tatuadorId" IN (SELECT _id FROM public.tatuadores WHERE owner_id=(select auth.uid())) AND EXISTS(SELECT 1 FROM public.profiles WHERE id="clienteId") IS FALSE)));
CREATE INDEX mensagens_client_idx ON public.mensagens("clienteId",data);
CREATE INDEX mensagens_artist_idx ON public.mensagens("tatuadorId",data);
CREATE INDEX mensagens_sender_idx ON public.mensagens(sender_id);
INSERT INTO public.tatuadores(_id,"UsuarioId",bio,especialidafdes,estudio) VALUES
('t1','{"_id":"u1","nome":"Rafa Ink","tipo":"tatuador"}','Blackwork e fineline. Cada traço conta uma história. Agenda aberta para dezembro.',ARRAY['Blackwork','Fineline','Lettering'],'{"endereco":413,"Rua":"Rua Augusta","latitude":-23.55,"longitude":-46.65}'),
('t2','{"_id":"u2","nome":"Duda Spray","tipo":"tatuador"}','Old school e neotrad com muito vermelho. Do flash ao fechamento de braço.',ARRAY['Old School','Neotrad'],'{"endereco":88,"Rua":"Rua XV de Novembro","latitude":-25.43,"longitude":-49.27}'),
('t3','{"_id":"u3","nome":"Caio Graffiti","tipo":"tatuador"}','Graffiti na pele: letras, tags e arte urbana em realismo sujo.',ARRAY['Graffiti','Realismo','Lettering'],'{"endereco":1200,"Rua":"Av. Paulista","latitude":-23.56,"longitude":-46.66}');
INSERT INTO public.portfolios(_id,"tatuadorId",titulo,descricao,estilo) VALUES ('p1','t1','Serpente','Serpente em blackwork no antebraço, 6h de sessão.','Blackwork'),('p2','t1','Rosa fina','Rosa em fineline na costela.','Fineline'),('p3','t1','Caveira','Caveira com pontilhismo pesado.','Blackwork'),('p4','t1','Fé','Lettering script no pescoço.','Lettering'),('p5','t1','Adaga','Adaga com gotas, traço fino.','Fineline'),('p6','t1','Mandala','Mandala geométrica nas costas.','Blackwork'),('p7','t2','Andorinha','Clássica andorinha old school.','Old School'),('p8','t2','Pantera','Pantera neotrad em vermelho e preto.','Neotrad'),('p9','t3','Tag city','Letreiro graffiti no braço inteiro.','Graffiti');