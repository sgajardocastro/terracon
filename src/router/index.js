import { createRouter, createWebHashHistory } from 'vue-router'
import useProfileStore from '@/store/profile.js'

const routes = [
  /*{
    path: '/',
    component: () => import('@/layouts/default/DefaultBHP.vue'),
    children: [
      {
        path: '',
        name: 'Home',
        // route level code-splitting
        // this generates a separate chunk (about.[hash].js) for this route
        // which is lazy-loaded when the route is visited.
        component: () => import('@/views/HomeBHP.vue'),
      },
    ],
    meta: {
      requireAuth: true
    }
  },*/
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/LoginBHP.vue'),
    /*meta: {
      requireAuth: true
    }*/
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginBHP.vue')
  },
  {
    path: '/inspeccion',
    name: 'inspeccion',
    component: () => import('@/views/InspeccionBHP.vue'),
    /*meta: {
      requireAuth: true
    }*/
  },/*,
  {
    path: '/inspeccion/:idInspeccion',
    name: 'inspeccion',
    component: () => import('@/views/Inspeccion.vue')
  },*/
  {
    path: '/checklist/:idInspeccion',
    name: 'checklist',
    component: () => import('@/views/ChecklistBHP.vue'),
    meta: {
      requireAuth: true
    }
  },
  {
    path: '/censo',
    name: 'censo',
    component: () => import('@/views/CensoBHP.vue'),
    meta: {
      templateFilter: 'exclude153'
    }
    /*meta: {
      requireAuth: true
    }*/
  },
  {
    path: '/asignaciones',
    name: 'asignaciones',
    component: () => import('@/views/AsignacionesBHP.vue')
  },
  {
    path: '/reclamos',
    name: 'reclamos',
    component: () => import('@/views/CensoBHP.vue'),
    meta: {
      templateFilter: 'only153'
    }
  },
  {
    path: '/firmas',
    name: 'firmas',
    component: () => import('@/views/FirmaElectronica.vue'),
    /*meta: {
      requireAuth: true
    }*/
  },
  {
    path: '/proyectosProduccion',
    name: 'ProyectosProduccion',
    component: () => import('@/views/ProyectosProduccion.vue'),
    /*meta: {
      requireAuth: true
    }*/
  },
  {
    path: '/parteProduccionDiaria',
    name: 'Parte Produccion Diaria',
    component: () => import('@/views/ParteProduccionDiaria.vue'),
    /*meta: {
      requireAuth: true
    }*/
  },
  {
    path: '/ppd2',
    name: 'PPD2',
    component: () => import('@/views/Ppd2View.vue'),
  },
  {
    path: '/ppd-enap',
    name: 'PpdEnap',
    component: () => import('@/views/PpdEnapView.vue'),
    meta: {
      requireAuth: true
    }
  },
  {
    path: '/vehiculos',
    name: 'EquiposMoviles',
    component: () => import('@/views/EquiposMoviles.vue'),
    /*meta: {
      requireAuth: true
    }*/
  },
  {
    path: '/equipamiento',
    name: 'Equipamiento',
    component: () => import('@/views/EquipamientoView.vue'),
    /*meta: {
      requireAuth: true
    }*/
  },
  {
    path: '/qr/equipamiento',
    name: 'QrEquipamientoPublico',
    component: () => import('@/views/EquipoQrPublico.vue'),
    props: { tipo: 'equipamiento' }
  },
  {
    path: '/qr/vehiculo',
    name: 'QrVehiculoPublico',
    component: () => import('@/views/EquipoQrPublico.vue'),
    props: { tipo: 'vehiculo' }
  },
  {
    path: '/formularios',
    name: 'FormulariosTerreno',
    component: () => import('@/views/FormulariosConexionView.vue'),
    meta: {
      requireAuth: true
    }
  },
  {
    path: '/mis-documentos',
    name: 'MisDocumentosPwa',
    component: () => import('@/views/MisDocumentosPwa.vue'),
  },
  {
    path: '/logout',
    name: 'logout',
    component: () => import('@/views/LogoutBHP.vue'),
    meta: {
      requireAuth: true
    }
  }
]

const router = createRouter({
  history: createWebHashHistory(process.env.BASE_URL),
  routes,
})

router.beforeEach((to, from, next) => {
  //console.log(to)
  //console.log(from)
  //console.log(next)
  var auth = false
  const profileStore = useProfileStore();
  const hasToken = !!localStorage.getItem('token')
  const hasUserDetail = !!localStorage.getItem('userDetail')
  if (localStorage.getItem('perfil') != null) {
    try {
      if (JSON.parse(localStorage.getItem('perfil')).auth) {
        profileStore.auth = true
        auth = true
      }
    } catch (e) {
      auth = false
    }
  }
  if (!auth && (hasToken || hasUserDetail)) {
    auth = true
  }
  const needAuth = to.meta.requireAuth
  //var auth = profileStore.auth;

  if (needAuth && !auth) {
    router.push({
      path: "/login",
    })
  } else {
    
    next()
  }
})

export default router
