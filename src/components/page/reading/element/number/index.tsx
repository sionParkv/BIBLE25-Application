import { TouchableOpacity, Text, StyleSheet, View, Pressable } from "react-native"

export const List1 = ({ count }: { count: number }) => {

  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <TenWrapper tensent={30} />
      <TenWrapper tensent={40} />
    </View>
  )

  // return (
  //   <View style={style.MainView}>
  //     {Array.from({ length: ten }, (_, d) =>
  //     (
  //       <TenWrapper key={d + ten} tensent={d * 10} />
  //     ))}
  //     <View style={style.View}>
  //       {!!num && Array.from({ length: num }, (_, id) => (

  //         <Pressable key={ten * id} style={style.TouchableOpacity}>
  //           <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
  //         </Pressable>

  //       ))}
  //     </View>
  //   </View>
  // )
}

export const List2 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + (id + 1)}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

export const List3 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List4 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List5 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List6 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List7 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List8 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List9 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List10 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List11 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List12 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List13 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List14 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <TenWrapper tensent={30} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List15 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List16 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List17 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List18 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <TenWrapper tensent={30} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List19 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <TenWrapper tensent={40} />
      <TenWrapper tensent={50} />
      <TenWrapper tensent={60} />
      <TenWrapper tensent={70} />
      <TenWrapper tensent={80} />
      <TenWrapper tensent={90} />
      <TenWrapper tensent={100} />
      <TenWrapper tensent={110} />
      <TenWrapper tensent={120} />
      <TenWrapper tensent={130} />
      <TenWrapper tensent={140} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List20 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List21 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List22 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List23 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <TenWrapper tensent={30} />
      <TenWrapper tensent={40} />
      <TenWrapper tensent={50} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List24 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <TenWrapper tensent={0} />
      <TenWrapper tensent={10} />
      <TenWrapper tensent={20} />
      <TenWrapper tensent={30} />
      <TenWrapper tensent={40} />
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List25 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List26 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List27 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List28 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List29 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List30 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List31 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List32 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List33 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List34 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List35 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List36 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List37 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List38 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}
export const List39 = ({ count }: { count: number }) => {
  const ten = Math.floor(count / 10)
  const num = count % 10

  return (
    <View style={style.MainView}>
      <View style={style.View}>
        {!!num && Array.from({ length: num }, (_, id) => (
          <Pressable key={Math.random()} style={style.TouchableOpacity}>
            <Text style={style.Text}>{`${ten * 10 + id + 1}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

export const ReturnEl = ({ count, index }: { count: number, index: number }) => {
  switch (index + 1) {
    case 1:
      return <List1 count={count} />
    case 2:
      return <List2 count={count} />
    case 3:
      return <List3 count={count} />
    case 4:
      return <List4 count={count} />
    case 5:
      return <List5 count={count} />
    case 6:
      return <List6 count={count} />
    case 7:
      return <List7 count={count} />
    case 8:
      return <List8 count={count} />
    case 9:
      return <List9 count={count} />
    case 10:
      return <List10 count={count} />
    case 11:
      return <List11 count={count} />
    case 12:
      return <List12 count={count} />
    case 13:
      return <List13 count={count} />
    case 14:
      return <List14 count={count} />
    case 15:
      return <List15 count={count} />
    case 16:
      return <List16 count={count} />
    case 17:
      return <List17 count={count} />
    case 18:
      return <List18 count={count} />
    case 19:
      return <List19 count={count} />
    case 20:
      return <List20 count={count} />
    case 21:
      return <List21 count={count} />
    case 22:
      return <List22 count={count} />
    case 23:
      return <List23 count={count} />
    case 24:
      return <List24 count={count} />
    case 25:
      return <List25 count={count} />
    case 26:
      return <List26 count={count} />
    case 27:
      return <List27 count={count} />
    case 28:
      return <List28 count={count} />
    case 29:
      return <List29 count={count} />
    case 30:
      return <List30 count={count} />
    case 31:
      return <List31 count={count} />
    case 32:
      return <List32 count={count} />
    case 33:
      return <List33 count={count} />
    case 34:
      return <List34 count={count} />
    case 35:
      return <List35 count={count} />
    case 36:
      return <List36 count={count} />
    case 37:
      return <List37 count={count} />
    case 38:
      return <List38 count={count} />
    case 39:
      return <List39 count={count} />
    default:
      return <></>
  }

}











const TenWrapper = ({ tensent }: { tensent: number }) => {

  return (
    <>
      <View style={style.View}>
        <Pressable style={style.TouchableOpacity}>
          <Text style={style.Text}>{tensent + 1}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity}>
          <Text style={style.Text}>{tensent + 2}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity}>
          <Text style={style.Text}>{tensent + 3}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity}>
          <Text style={style.Text}>{tensent + 4}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text style={style.Text}>{tensent + 5}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text style={style.Text}>{tensent + 6}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text style={style.Text}>{tensent + 7}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text style={style.Text}>{tensent + 8}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text style={style.Text}>{tensent + 9}</Text>
        </Pressable>
        <Pressable style={style.TouchableOpacity} >
          <Text style={style.Text}>{!tensent ? 10 : tensent + 10}</Text>
        </Pressable>
      </View>
    </>
  )
}

const style = StyleSheet.create({
  MainView: {
    display: 'flex',
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  }
  ,
  View: {
    width: '90%',
    backgroundColor: 'white',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    marginVertical: 10

  },
  TouchableOpacity: {
    width: '10%',
    justifyContent: 'center',
    fontSize: 14,
  },
  Text: {
    textAlign: 'center'
  }
})