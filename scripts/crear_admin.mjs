import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach((line) => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const val = parts
      .slice(1)
      .join('=')
      .trim()
      .replace(/^["']|["']$/g, '');
    env[key] = val;
  }
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const email = 'seba.ap793@gmail.com';
  const tempPassword = 'AdminMutual2026!';

  console.log('1. Checking if user already exists...');
  const { data: listData } = await supabase.auth.admin.listUsers();
  let user = listData?.users?.find((u) => u.email === email);

  if (!user) {
    console.log('Creating auth user:', email);
    const { data: created, error: errCreate } = await supabase.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        nombre: 'Sebastián',
        apellido: 'Administrador',
      },
      app_metadata: {
        roles: ['super_admin', 'admin_plataforma'],
      },
    });

    if (errCreate) {
      console.error('Error creating user in auth:', errCreate);
      process.exit(1);
    }
    user = created.user;
    console.log('User created in auth with ID:', user.id);
  } else {
    console.log('User exists with ID:', user.id, '. Updating metadata and password...');
    const { data: updated, error: errUpdate } = await supabase.auth.admin.updateUserById(user.id, {
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        nombre: 'Sebastián',
        apellido: 'Administrador',
      },
      app_metadata: {
        roles: ['super_admin', 'admin_plataforma'],
      },
    });
    if (errUpdate) {
      console.error('Error updating user:', errUpdate);
    } else {
      user = updated.user;
      console.log('User updated successfully.');
    }
  }

  console.log('2. Upserting into public.perfiles...');
  const { error: errPerfil } = await supabase.from('perfiles').upsert(
    {
      id: user.id,
      nombre: 'Sebastián',
      apellido: 'Administrador',
      activo: true,
    },
    { onConflict: 'id' },
  );

  if (errPerfil) {
    console.error('Error upserting perfil:', errPerfil);
  } else {
    console.log('Perfil upserted successfully.');
  }

  console.log('3. Assigning roles in public.usuario_rol...');
  for (const rol of ['super_admin', 'admin_plataforma']) {
    const { data: existing } = await supabase
      .from('usuario_rol')
      .select('id')
      .eq('usuario_id', user.id)
      .eq('rol', rol)
      .maybeSingle();

    if (!existing) {
      const { error: errInsert } = await supabase.from('usuario_rol').insert({
        usuario_id: user.id,
        rol,
        activo: true,
      });
      if (errInsert) console.error(`Error inserting role ${rol}:`, errInsert);
      else console.log(`Role ${rol} inserted successfully.`);
    } else {
      console.log(`Role ${rol} already assigned.`);
    }
  }

  console.log('\n--- SUCCESS! ---');
  console.log('Email:', email);
  console.log('Password:', tempPassword);
  console.log('Roles:', ['super_admin', 'admin_plataforma']);
}

main();
